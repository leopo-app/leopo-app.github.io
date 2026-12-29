// Le cours de maths : chaque exercice est fabriqué, donc on ne revoit pas toujours les mêmes nombres.
// Une question est une suite de morceaux : nombres, signes, { f: [3, 4] } pour une fraction, { p: [2, 3] } pour une puissance.
import { T, entre, tirer, melanger, qcm, differents } from "./outils.js";
import { arrondi, pgcd, f, calcul, nombre, auChoix } from "./maths-base.js";
import { SECTIONS_AVANCEES } from "./maths-avancees.js";
import { SECTIONS_NOMBRES } from "./maths-nombres.js";
import { SECTIONS_SUITE } from "./maths-suite.js";
import { SECTIONS_AUTRES } from "./maths-autres.js";
import { SECTIONS_ENCORE } from "./maths-encore.js";
import { SECTIONS_EXTRA } from "./maths-extra.js";
import { SECTIONS_BIS } from "./maths-bis.js";
import { SECTIONS_TER } from "./maths-ter.js";
import { SECTIONS_QUATER } from "./maths-quater.js";
import { SECTIONS_QUINQUIES } from "./maths-quinquies.js";
import { SECTIONS_SEXIES } from "./maths-sexies.js";

const pres = (n) => [n + 1, n - 1, n + 10, n - 10, n + 2];
const enPaires = (h, n, faire) => {
  const vus = [new Set(), new Set()], paires = [];
  for (let k = 0; paires.length < n && k < 200; k++) {
    const p = faire(), [a, b] = p.map((x) => JSON.stringify(x));
    if (vus[0].has(a) || vus[1].has(b)) continue;
    vus[0].add(a); vus[1].add(b);
    paires.push(p);
  }
  return { genre: "association", consigne: T("Associe les paires"), paires };
};

/** Une opération sous trois formes : choisir, taper, associer. */
const operation = (tirage) => (h, niveau, i) => {
  if (i === 3) return enPaires(h, 4, () => { const [q, r] = tirage(h, niveau); return [q, [r]]; });
  const [q, r, leurres] = tirage(h, niveau);
  return i % 2 || niveau > 1 ? nombre([...q, "="], r) : auChoix(h, [...q, "= ?"], r, leurres ?? pres(r));
};

const additionner = operation((h, n) => { const a = entre(h, 1, 5 + n * 4), b = entre(h, 1, 5 + n * 3); return [[a, "+", b], a + b]; });
const soustraire = operation((h, n) => { const b = entre(h, 1, 5 + n * 3), r = entre(h, 0, 5 + n * 4); return [[r + b, "−", b], r]; });
const grandsNombres = operation((h, n) => {
  const a = entre(h, 12, [40, 60, 99, 450][n]), b = entre(h, 11, [30, 40, 89, 400][n]);
  return h() < 0.5 ? [[a, "+", b], a + b] : [[Math.max(a, b), "−", Math.min(a, b)], Math.abs(a - b)];
});
const table = (bas, haut) => operation((h, n) => {
  const a = entre(h, bas, haut), b = entre(h, 2, n > 1 ? 12 : 10);
  return [h() < 0.5 ? [a, "×", b] : [b, "×", a], a * b, [a * (b + 1), a * (b - 1), (a + 1) * b, a * b + 2]];
});
const diviser = operation((h, n) => { const a = entre(h, 2, 5 + n * 2), r = entre(h, 2, 10); return [[a * r, "÷", a], r, [r + 1, r - 1, r + 2, a + r]]; });
const priorites = operation((h, n) => {
  const [a, b, c] = [entre(h, 2, 9), entre(h, 2, 6), entre(h, 2, 6)];
  return tirer(h, [
    [[a, "+", b, "×", c], a + b * c, [(a + b) * c, a + b + c, a * b + c]],
    [[a * b, "−", c], a * b - c, pres(a * b - c)],
    ...(n ? [[["(", a, "+", b, ")", "×", c], (a + b) * c, [a + b * c, a + b + c, a * c + b]]] : []),
    ...(n > 1 ? [[[a * c, "÷", c, "+", b], a + b, [a, a * c + b, a - b + 10]]] : []),
  ].slice(n ? 1 : 0));
});

const PROBLEMES = [
  (h, k) => { const [a, b] = [entre(h, 3, 9), entre(h, 4, 6 + k * 3)]; return [T("Il y a {a} boîtes de {b} crayons. Combien de crayons en tout ?", { a, b }), a * b]; },
  (h, k) => { const [a, b] = [entre(h, 3, 9), entre(h, 3, 9)]; return [T("{total} biscuits sont partagés entre {a} amis. Combien chacun en reçoit-il ?", { total: a * b, a }), b]; },
  (h, k) => { const b = entre(h, 8, 20 + k * 15), r = entre(h, 5, 30); return [T("Un livre a {total} pages. Nina en a lu {b}. Combien lui en reste-t-il ?", { total: b + r, b }), r]; },
  (h, k) => { const [a, b] = [entre(h, 11, 30 + k * 20), entre(h, 11, 40)]; return [T("Tom marche {a} minutes le matin et {b} minutes le soir. Combien de minutes marche-t-il en tout ?", { a, b }), a + b]; },
  (h, k) => { const [a, b] = [entre(h, 2, 6), entre(h, 2, 9)], reste = entre(h, 1, 12); return [T("Léa a {total} $. Elle achète {a} cahiers à {b} $ chacun. Combien d'argent lui reste-t-il ?", { total: a * b + reste, a, b }), reste]; },
  (h, k) => { const [a, b, c] = [entre(h, 2, 5), entre(h, 5, 12), entre(h, 2, 9)]; return [T("Hugo remplit {a} sacs de {b} pommes. Il reste {c} pommes. Combien y avait-il de pommes ?", { a, b, c }), a * b + c]; },
];
const problemes = (h, niveau, i) => { const [question, r] = PROBLEMES[(i + entre(h, 0, 1)) % (niveau ? 6 : 4)](h, niveau); return { ...nombre(question, r), consigne: T("Résous le problème") }; };

/* ---------- Fractions et décimaux ---------- */

const fraction = (h, max) => { const d = entre(h, 2, max); return [entre(h, 1, d - 1), d]; };
function lireFraction(h, niveau, i) {
  const [n, d] = fraction(h, 4 + niveau * 2);
  if (i % 2) return { genre: "colorier", consigne: T("Colorie cette fraction"), question: [f(n, d)], n, d, attendu: [f(n, d)] };
  return qcm(h, { consigne: T("Quelle fraction est coloriée ?"), visuel: { type: "fraction", n, d }, bonne: f(n, d), leurres: melanger(h, [f(d - n, d), f(n, d + 1), f(n + 1, d + 1), f(d, n + d)]) });
}
function equivalentes(h, niveau, i) {
  const [n0, d0] = fraction(h, 4 + niveau), g = pgcd(n0, d0), [n, d] = [n0 / g, d0 / g], k = entre(h, 2, 3 + niveau);
  if (i % 3 === 2) return { ...nombre([f(n, d), "=", f("?", d * k)], n * k), consigne: T("Trouve le nombre qui manque") };
  const faux = [f(n + k, d + k), f(n * k, d * k + 1), f(n * k + 1, d * k), f(n, d * k)].filter(({ f: [x, y] }) => x * d !== y * n);
  return qcm(h, { consigne: T("Quelle fraction est égale à celle-ci ?"), question: [f(n, d)], bonne: f(n * k, d * k), leurres: melanger(h, faux) });
}
const COMPARER = ["<", "=", ">"];
const comparer = (h, a, b, va, vb) => qcm(h, { consigne: T("Quel signe convient ?"), question: [a, "?", b], bonne: COMPARER[Math.sign(arrondi(va - vb)) + 1], leurres: COMPARER, ordre: true });
function comparerFractions(h, niveau, i) {
  if (i === 5) {
    const l = differents(4, () => { const [n, d] = fraction(h, 5 + niveau); return pgcd(n, d) === 1 ? { valeurs: f(n, d), v: n / d } : null; }).sort((a, b) => a.v - b.v);
    return { genre: "ranger", consigne: T("Range du plus petit au plus grand"), valeurs: l.map((x) => x.valeurs) };
  }
  const [a, b] = fraction(h, 5 + niveau), c = niveau ? entre(h, 2, 6 + niveau) : b, n = entre(h, 1, c - 1 || 1);
  return comparer(h, f(a, b), f(n, c), a / b, n / c);
}
function additionnerFractions(h, niveau, i) {
  const d = entre(h, 3, 6 + niveau), k = niveau > 1 ? 2 : 1, a = entre(h, 1, d - 2), b = entre(h, 1, (d - a) * k - 1 || 1);
  const moins = niveau && i % 3 === 1 && a * k > b;
  const n = a * k + (moins ? -b : b), dd = d * k;
  const faux = [f(a + b, d + dd), f(n + 1, dd), f(Math.max(1, n - 1), dd), f(n, dd + 1)].filter(({ f: [x, y] }) => x * dd !== y * n);
  return qcm(h, { consigne: calcul, question: [f(a, d), moins ? "−" : "+", f(b, dd)], bonne: f(n, dd), leurres: melanger(h, faux) });
}
function decimaux(h, niveau, i) {
  const x = entre(h, 1, 9) + entre(h, 1, 9) / 10, y = entre(h, 1, 9) + entre(h, 1, niveau ? 99 : 9) / (niveau ? 100 : 10);
  if (i % 4 === 0) return comparer(h, arrondi(x), arrondi(y), x, y);
  if (i % 4 === 1) { const v = entre(h, 1, 19) / 10; return { genre: "placer", consigne: T("Place ce nombre sur la ligne"), question: [v], min: 0, max: 2, pas: 0.1, reponse: v, attendu: v }; }
  if (i % 4 === 2) return nombre([arrondi(Math.max(x, y)), niveau > 1 ? "−" : "+", arrondi(Math.min(x, y)), "="], niveau > 1 ? Math.abs(x - y) : x + y);
  const l = differents(4, () => { const v = arrondi(entre(h, 1, 3) + entre(h, 0, 99) / 100); return { valeurs: v }; }).map((o) => o.valeurs).sort((a, b) => a - b);
  return { genre: "ranger", consigne: T("Range du plus petit au plus grand"), valeurs: l };
}
function pourcentages(h, niveau, i) {
  if (i % 3 === 0) { const n = niveau ? entre(h, 5, 95) : entre(h, 1, 9) * 10; return qcm(h, { consigne: T("Quel pourcentage est colorié ?"), visuel: { type: "grille", n }, bonne: `${n} %`, leurres: melanger(h, [100 - n, n + 10, Math.abs(n - 10), n + 5]).filter((x) => x !== n && x > 0).map((x) => `${x} %`) }); }
  const p = tirer(h, [[50, 10], [10, 50], [25, 75, 20], [5, 15, 30, 60]][niveau]), base = entre(h, 1, 10) * (p % 25 ? 20 : 4) * (niveau ? 1 : 5);
  if (i % 3 === 1) return { ...nombre(T("{p} % de {n}", { p, n: base }), (p * base) / 100) };
  return qcm(h, { consigne: T("Quelle fraction est égale à ce pourcentage ?"), question: [`${p} %`], bonne: f(p / pgcd(p, 100), 100 / pgcd(p, 100)), leurres: melanger(h, [f(1, p), f(1, 3), f(2, 3), f(3, 5), f(1, 8)]) });
}

/* ---------- Mesurer ---------- */

const heure = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
function lireHeure(h, niveau, i) {
  const pas = [30, 15, 5, 5][niveau], x = entre(h, 1, 12), m = entre(h, 0, 60 / pas - 1) * pas;
  if (i % 2) return { genre: "regler", consigne: T("Règle l'horloge"), question: [heure(x, m)], heures: x, minutes: m, pas, attendu: heure(x, m) };
  return qcm(h, { consigne: T("Quelle heure est-il ?"), visuel: { type: "horloge", heures: x, minutes: m }, bonne: heure(x, m), leurres: melanger(h, [heure((x % 12) + 1, m), heure(x, (m + 30) % 60), heure(x, (m + pas) % 60), heure(((x + 10) % 12) + 1, m)]) });
}
function durees(h, niveau, i) {
  const pas = niveau ? 5 : 15, debut = entre(h, 8, 17) * 60 + entre(h, 0, 60 / pas - 1) * pas, d = entre(h, 2, niveau ? 18 : 8) * pas;
  const hm = (n) => heure(Math.floor(n / 60), n % 60);
  if (i % 3 === 0) { const k = entre(h, 1, 3 + niveau), m = niveau ? entre(h, 1, 11) * 5 : 0; return nombre(m ? T("{h} h {m} min = ? min", { h: k, m }) : T("{h} h = ? min", { h: k }), k * 60 + m); }
  if (i % 3 === 1) return { ...nombre(T("Le film va de {a} à {b}. Combien de minutes dure-t-il ?", { a: hm(debut), b: hm(debut + d) }), d), consigne: T("Résous le problème") };
  return qcm(h, { consigne: T("Résous le problème"), question: T("Le train part à {a}. Le trajet dure {n} minutes. À quelle heure arrive-t-il ?", { a: hm(debut), n: d }), bonne: hm(debut + d), leurres: melanger(h, [hm(debut + d + 10), hm(debut + d + 60), hm(debut + d - 5), hm(debut + d + 5)]) });
}
const UNITES_LONGUEUR = [["cm", "mm", 10], ["m", "cm", 100], ["km", "m", 1000], ["kg", "g", 1000], ["L", "mL", 1000]];
function longueurs(h, niveau, i) {
  if (i % 2 === 0 && niveau < 3) { const x = niveau ? entre(h, 5, 95) / 10 : entre(h, 1, 9); return { ...nombre(null, x), consigne: T("Combien de centimètres mesure le crayon ?"), visuel: { type: "regle", longueur: x } }; }
  const [grand, petit, k] = tirer(h, UNITES_LONGUEUR.slice(0, 2 + niveau)), a = niveau > 1 ? entre(h, 11, 99) / 10 : entre(h, 2, 9);
  return h() < 0.6 ? nombre([a, grand, "= ?", petit], a * k) : nombre([a * k, petit, "= ?", grand], a);
}
const rectangle = (aire) => (h, niveau, i) => {
  const l = entre(h, 3, 8 + niveau * 2), t = i % 3 === 2 ? l : entre(h, 2, Math.min(l, 6 + niveau)), r = aire ? l * t : 2 * (l + t);
  const consigne = aire ? T("Quelle est l'aire de ce rectangle, en carrés ?") : T("Quel est le tour de ce rectangle, en centimètres ?");
  const visuel = { type: "rectangle", l, h: t, carreaux: aire && niveau < 2 };
  if (niveau > 1 && i % 4 === 3 && l !== t) return nombre(aire ? T("L'aire d'un rectangle est {a}. Sa longueur est {l}. Quelle est sa largeur ?", { a: r, l }) : T("Le tour d'un carré est {a}. Combien mesure un côté ?", { a: l * 4 }), aire ? t : l, { consigne: T("Résous le problème") });
  return i % 2 ? nombre(null, r, { consigne, visuel }) : auChoix(h, null, r, [aire ? 2 * (l + t) : l * t, l + t, r + l, r + t, r - 1], { consigne, visuel });
};
const ANGLES = [T("Aigu"), T("Droit"), T("Obtus")];
function angles(h, niveau, i) {
  const d = i % 5 === 4 ? 90 : entre(h, 3, 16) * 10;
  if (i % 2 === 0) return qcm(h, { consigne: T("Quel est ce genre d'angle ?"), visuel: { type: "angle", degres: d }, bonne: ANGLES[Math.sign(d - 90) + 1], leurres: ANGLES, ordre: true });
  if (niveau && i % 4 === 1) { const a = entre(h, 3, 9) * 10, b = entre(h, 2, Math.min(9, 17 - a / 10)) * 10; return nombre(T("Un triangle a un angle de {a}° et un angle de {b}°. Combien mesure le troisième ?", { a, b }), 180 - a - b, { consigne: T("Résous le problème") }); }
  return qcm(h, { consigne: T("Combien mesure cet angle, à peu près ?"), visuel: { type: "angle", degres: d }, bonne: `${d}°`, leurres: melanger(h, [d + 50, d - 50, 180 - d, d + 100, d - 90].filter((x) => x > 10 && x < 180 && Math.abs(x - d) >= 30)).map((x) => `${x}°`) });
}

/* ---------- Vers l'algèbre ---------- */

const signe = (n) => (n < 0 ? `(${"−"}${-n})` : n);
function negatifs(h, niveau, i) {
  const a = entre(h, -9, 9), b = entre(h, -9 - niveau, 9 + niveau);
  if (i % 4 === 0) return { genre: "placer", consigne: T("Place ce nombre sur la ligne"), question: [a], min: -10, max: 10, pas: 1, reponse: a, attendu: a };
  if (i % 4 === 1) return comparer(h, a, b, a, b);
  if (niveau > 1 && i % 4 === 2) return nombre([a, "×", signe(b), "="], a * b || 0);
  return h() < 0.5 ? nombre([a, "+", signe(b), "="], a + b) : nombre([a, "−", signe(b), "="], a - b);
}
function suites(h, niveau, i) {
  const debut = entre(h, 1, 12), k = entre(h, 2, 4 + niveau * 2);
  let l = Array.from({ length: 6 }, (_, n) => debut + n * k);
  if (niveau && i % 3 === 1) l = l.map((x) => 6 * k - (x - debut) + debut);
  if (niveau > 1 && i % 3 === 2) l = Array.from({ length: 6 }, (_, n) => ((debut % 4) + 1) * 2 ** n);
  const trou = niveau ? entre(h, 2, 5) : 5;
  return nombre(l.flatMap((x, n) => [n === trou ? "?" : x, n < 5 ? "," : ""]).filter((x) => x !== ""), l[trou], { consigne: T("Quel nombre manque dans cette suite ?") });
}
function puissances(h, niveau, i) {
  const x = entre(h, 2, 9 + niveau), cube = niveau && i % 3 === 1, y = cube ? entre(h, 2, 5) : x;
  if (niveau > 1 && i % 3 === 2) return nombre(["√", x * x, "="], x);
  return i % 2 ? nombre([{ p: [y, cube ? 3 : 2] }, "="], y ** (cube ? 3 : 2)) : auChoix(h, [{ p: [y, cube ? 3 : 2] }, "= ?"], y ** (cube ? 3 : 2), [y * 2, y * 3, (y + 1) ** 2, y * y + y]);
}
function equations(h, niveau, i) {
  const x = entre(h, 1, 9 + niveau), a = entre(h, 2, 6), b = entre(h, 1, 12);
  const q = [["x", "+", b, "=", x + b], ["x", "−", b, "=", x - b], [a, "x", "=", a * x], [a, "x", "+", b, "=", a * x + b]];
  const choix = q.filter((l) => l.at(-1) >= 0 || niveau > 1).slice(niveau > 1 ? 1 : 0, niveau ? 4 : 2);
  const l = choix[i % choix.length];
  return i % 2 ? nombre(l, x, { consigne: T("Combien vaut x ?") }) : auChoix(h, l, x, [x + 1, x + b, Math.abs(x - b), x + 2, x * 2], { consigne: T("Combien vaut x ?") });
}
function moyennes(h, niveau, i) {
  const n = 3 + (niveau > 1), m = entre(h, 4, 12 + niveau * 3), l = [];
  for (let k = 0; k < n - 1; k++) l.push(m + entre(h, -3, 3));
  const dernier = m * n - l.reduce((a, b) => a + b, 0);
  if (dernier < 0) return null;
  const tous = [...l, dernier];
  if (i % 3 === 2) { const t = [...new Set([...tous, m + 5, m + 6])].sort((a, b) => a - b); if (t.length % 2 === 0) t.pop(); return nombre(melanger(h, t).flatMap((x, k) => [k ? "," : "", x]).filter((x) => x !== ""), t[(t.length - 1) / 2], { consigne: T("Quel nombre est au milieu quand on les range ?") }); }
  return nombre(tous.flatMap((x, k) => [k ? "," : "", x]).filter((x) => x !== ""), m, { consigne: T("Quelle est la moyenne de ces nombres ?") });
}
function probabilites(h, niveau, i) {
  const a = entre(h, 1, 3 + niveau), b = entre(h, 1, 4 + niveau), billes = { type: "billes", violettes: a, jaunes: b };
  if (a === b) return null;
  if (i % 3 === 0) return qcm(h, { consigne: T("Tu prends une bille sans regarder. Quelle couleur est la plus probable ?"), visuel: billes, bonne: a > b ? T("Violet") : T("Jaune"), leurres: [T("Violet"), T("Jaune")], ordre: true });
  return qcm(h, { consigne: T("Quelle est la chance de prendre une bille violette ?"), visuel: billes, bonne: f(a, a + b), leurres: melanger(h, [f(b, a + b), f(a, b === a ? b + 1 : b), f(1, a + b + 1), f(a + 1, a + b + 1)]) });
}

const SECTIONS = [
  ["Calculer", [
    ["additions", "Additionner", "Pour additionner, passe par la dizaine : 8 + 5, c'est 8 + 2, puis encore 3.", additionner],
    ["soustractions", "Soustraire", "Soustraire, c'est chercher ce qui manque : 13 − 8, c'est ce qu'il faut ajouter à 8 pour faire 13.", soustraire],
    ["grands-nombres", "Les grands nombres", "Calcule les dizaines d'un côté et les unités de l'autre, puis réunis-les.", grandsNombres],
    ["tables-1", "Les tables de 2 à 5", "Multiplier, c'est additionner plusieurs fois le même nombre : 3 × 4, c'est 4 + 4 + 4.", table(2, 5)],
    ["tables-2", "Les tables de 6 à 9", "Pour multiplier par 9, multiplie par 10, puis enlève une fois le nombre.", table(6, 9)],
    ["divisions", "Diviser", "Diviser, c'est faire la multiplication à l'envers : 42 ÷ 6 = 7, car 6 × 7 = 42.", diviser],
    ["priorites", "L'ordre des opérations", "On calcule d'abord les parenthèses, puis × et ÷, puis + et −.", priorites],
    ["problemes", "Les problèmes", "Lis la question, repère les nombres utiles, puis choisis l'opération.", problemes],
  ]],
  ["Fractions et décimaux", [
    ["fractions", "Lire une fraction", "En bas, le nombre de parts égales. En haut, le nombre de parts prises.", lireFraction],
    ["equivalentes", "Les fractions égales", "Si tu multiplies le haut et le bas par le même nombre, la fraction ne change pas.", equivalentes],
    ["comparer", "Comparer des fractions", "Avec le même nombre en bas, la plus grande est celle qui a le plus grand nombre en haut.", comparerFractions],
    ["additionner-fractions", "Additionner des fractions", "Mets d'abord le même nombre en bas. Ensuite, additionne seulement les nombres du haut.", additionnerFractions],
    ["decimaux", "Les nombres décimaux", "Après la virgule viennent les dixièmes, puis les centièmes. 0,5 est plus grand que 0,45.", decimaux],
    ["pourcentages", "Les pourcentages", "Un pourcentage est une part sur 100. 50 %, c'est la moitié. 10 %, c'est un dixième.", pourcentages],
  ]],
  ["Mesurer", [
    ["heure", "Lire l'heure", "La petite aiguille montre l'heure. La grande montre les minutes : chaque nombre vaut 5 minutes.", lireHeure],
    ["durees", "Les durées", "Une heure a 60 minutes. Pour trouver une durée, avance d'abord jusqu'à l'heure suivante.", durees],
    ["longueurs", "Les mesures", "1 km = 1000 m, 1 m = 100 cm et 1 cm = 10 mm. 1 kg = 1000 g et 1 L = 1000 mL.", longueurs],
    ["perimetre", "Le périmètre", "Le périmètre est la longueur du tour. Additionne tous les côtés.", rectangle(false)],
    ["aire", "L'aire", "L'aire est la surface à l'intérieur. Pour un rectangle, multiplie la longueur par la largeur.", rectangle(true)],
    ["angles", "Les angles", "Un angle droit mesure 90°. Un angle aigu est plus petit, un angle obtus est plus grand. Les angles d'un triangle font 180°.", angles],
  ]],
  ["Vers l'algèbre", [
    ["negatifs", "Les nombres négatifs", "Sous zéro, les nombres ont un signe moins. Enlever −3 revient à ajouter 3.", negatifs],
    ["suites", "Les suites", "Cherche ce qui change d'un nombre au suivant : une addition, une soustraction ou une multiplication.", suites],
    ["puissances", "Les puissances", "Le petit nombre dit combien de fois le nombre apparaît : 4² = 4 × 4. La racine carrée fait l'inverse : √16 = 4.", puissances],
    ["equations", "Les équations", "Fais la même chose des deux côtés jusqu'à ce que x soit seul.", equations],
    ["moyennes", "Moyenne et médiane", "Pour la moyenne, additionne tout, puis divise par la quantité de nombres. La médiane est le nombre du milieu.", moyennes],
    ["probabilites", "Les probabilités", "La chance d'un résultat, c'est le nombre de cas voulus sur le nombre de cas possibles.", probabilites],
  ]],
];

export const UNITES = [...SECTIONS, ...SECTIONS_AVANCEES, ...SECTIONS_NOMBRES, ...SECTIONS_SUITE, ...SECTIONS_AUTRES, ...SECTIONS_ENCORE, ...SECTIONS_EXTRA, ...SECTIONS_BIS, ...SECTIONS_TER, ...SECTIONS_QUATER, ...SECTIONS_QUINQUIES, ...SECTIONS_SEXIES].flatMap(([section, unites]) => unites.map(([id, titre, explication, faire]) => ({
  id, titre, section, explication, exercices: (niveau, h) => differents(10, (i) => faire(h, niveau, i)),
})));
/** Des calculs rapides pour le jeu contre la montre. */
export const eclair = (h) => tirer(h, [additionner, soustraire, table(2, 9), diviser, grandsNombres])(h, tirer(h, [0, 1]), 0);
