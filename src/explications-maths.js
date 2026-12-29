// Pourquoi cette réponse ? Après une erreur en maths, quelques lignes refont le calcul avec les nombres de l'exercice.
// Une ligne est un calcul (le même dans toutes les langues) ou une phrase T(…) à traduire.
import { T } from "./outils.js";
import { arrondi, pgcd } from "./maths-base.js";
import { ecrire } from "./maths-avancees.js";
import { NOMBRES } from "./explications-nombres.js";
import { SUITE } from "./explications-suite.js";
import { AUTRES } from "./explications-autres.js";
import { ENCORE } from "./explications-encore.js";
import { EXTRA } from "./explications-extra.js";
import { BIS } from "./explications-bis.js";
import { TER } from "./explications-ter.js";
import { QUATER } from "./explications-quater.js";
import { QUINQUIES } from "./explications-quinquies.js";
import { SEXIES } from "./explications-sexies.js";

const m = (n) => String(arrondi(n)).replace("-", "−");
const par = (n) => (n < 0 ? `(${m(n)})` : m(n)); // un nombre négatif au milieu d'un calcul
const frac = ({ f: [a, b] }) => `${a}/${b}`;
const somme = (l) => l.reduce((a, b) => a + b, 0);
const tri = (l) => [...l].sort((a, b) => a - b);
const nombres = (q) => q.filter((x) => typeof x === "number");
/** « a × b = c » ; les nombres négatifs qui suivent un signe sont entre parenthèses. */
const op = (a, signe, b, r) => `${m(a)} ${signe} ${par(b)} = ${m(r)}`;
const plus = (a, b) => op(a, "+", b, a + b), moins = (a, b) => op(a, "−", b, a - b), fois = (a, b) => op(a, "×", b, a * b), divise = (a, b) => op(a, "÷", b, a / b);
const additionner = (l) => `${l.map((x, i) => (i ? par(x) : m(x))).join(" + ")} = ${m(somme(l))}`;
/** Comme « additionner », mais « + (−3) » s'écrit « − 3 ». */
const enchainer = (l) => `${l.map((x, i) => (i ? `${x < 0 ? "−" : "+"} ${m(Math.abs(x))}` : m(x))).join(" ")} = ${m(somme(l))}`;
/** Le même nombre de chiffres après la virgule partout. */
const aligner = (...l) => { const n = Math.max(...l.map((x) => (String(arrondi(x)).split(".")[1] ?? "").length)); return l.map((x) => arrondi(x).toFixed(n)); };

/* ---------- Opérations ---------- */

function addition(a, b) {
  if (![a, b].every(Number.isInteger)) { const [x, y, r] = aligner(a, b, a + b); return [T("Écris autant de chiffres après la virgule."), `${x} + ${y} = ${r}`]; }
  if (b < 0) return [T("Ajouter un nombre négatif, c'est enlever."), moins(a, -b)];
  if (a < 0) return [T("Sur la ligne des nombres, pars de {a} et avance de {b}.", { a, b }), plus(a, b)];
  const [x, y] = a >= b ? [a, b] : [b, a], manque = 10 - (x % 10);
  if (y >= 10 && y % 10) { const d = y - (y % 10); return [T("Ajoute d'abord les dizaines, puis les unités."), plus(x, d), plus(x + d, y % 10)]; }
  if (x % 10 && y > manque) return [T("Passe par la dizaine."), plus(x, manque), plus(x + manque, y - manque)];
  return [T("Pars de {a} et avance de {b}.", { a: x, b: y }), plus(x, y)];
}
function soustraction(a, b) {
  if (![a, b].every(Number.isInteger)) { const [x, y, r] = aligner(a, b, a - b); return [T("Écris autant de chiffres après la virgule."), `${x} − ${y} = ${r}`]; }
  if (b < 0) return [T("Enlever un nombre négatif, c'est ajouter."), plus(a, -b)];
  if (a < b || a < 0) return [T("Sur la ligne des nombres, pars de {a} et recule de {b}.", { a, b }), moins(a, b)];
  if (b >= 10 && b % 10) { const d = b - (b % 10); return [T("Enlève d'abord les dizaines, puis les unités."), moins(a, d), moins(a - d, b % 10)]; }
  return [T("Cherche ce qu'il faut ajouter à {b} pour obtenir {a}.", { a, b }), plus(b, a - b), moins(a, b)];
}
function multiplication(a, b) {
  if (!a || !b) return [T("Un nombre multiplié par 0 donne 0."), fois(a, b)];
  if (a < 0 || b < 0) return [a * b > 0 ? T("Deux signes pareils donnent un résultat positif.") : T("Deux signes différents donnent un résultat négatif."), fois(Math.abs(a), Math.abs(b)), fois(a, b)];
  const [petit, grand] = tri([a, b]);
  if (petit === 10 || grand === 10) return [T("Pour multiplier par 10, écris un 0 à la fin."), fois(a, b)];
  if (petit === 9 || grand === 9) { const x = petit === 9 ? grand : petit; return [T("Pour 9 fois, fais 10 fois, puis enlève une fois."), fois(10, x), moins(10 * x, x)]; }
  if (petit <= 5) return [T("Multiplier, c'est additionner plusieurs fois le même nombre."), additionner(Array(petit).fill(grand))];
  return [T("Coupe la multiplication en deux."), fois(5, grand), fois(petit - 5, grand), plus(5 * grand, (petit - 5) * grand)];
}
const division = (a, b) => [T("Cherche combien de fois {b} entre dans {a}.", { a, b }), fois(a / b, b), divise(a, b)];
const operation = (a, signe, b) => ({ "+": addition, "−": soustraction, "×": multiplication, "÷": division })[signe](a, b);
const faire = (a, s, b) => ({ "+": plus, "−": moins, "×": fois, "÷": divise })[s](a, b);

function fractions(x, signe, y) {
  const [a, d] = x.f, [b, dd] = y.f, k = dd / d, r = signe === "+" ? a * k + b : a * k - b;
  return [...(k > 1 ? [T("Mets le même nombre en bas."), `${a}/${d} = ${a * k}/${dd}`] : []), T("Garde le nombre du bas et calcule seulement le haut."), faire(a * k, signe, b), `${a * k}/${dd} ${signe} ${b}/${dd} = ${r}/${dd}`];
}
const MESURES = { "m cm": 100, "cm mm": 10, "km m": 1000, "kg g": 1000, "L mL": 1000 };
const puissance = ([x, k]) => `${x}${k === 3 ? "³" : "²"} = ${Array(k).fill(x).join(" × ")} = ${x ** k}`;

/** Une question « Calcule » écrite en morceaux. */
export function calculer(question) {
  const q = question.filter((x) => x !== "=" && x !== "= ?"), s = question.join(" ");
  if (q[0]?.p) return q.length === 1 ? [T("Le petit nombre dit combien de fois multiplier."), puissance(q[0].p)] : [puissance(q[0].p), puissance(q[2].p), plus(q[0].p[0] ** 2, q[2].p[0] ** 2)];
  if (q[0] === "√") { const r = Math.sqrt(q[1]); return [T("Cherche le nombre qui, multiplié par lui-même, donne {n}.", { n: q[1] }), fois(r, r), racine(q[1])]; }
  if (q[0]?.f) return fractions(...q);
  if (q[0] === "(") return [T("Commence par la parenthèse."), faire(q[1], q[2], q[3]), faire(q[1] + q[3], q[5], q[6])];
  if (/[a-zA-Z]/.test(s)) {
    const [a, u, v] = q, k = MESURES[`${u} ${v}`];
    return k ? [`1 ${u} = ${k} ${v}`, fois(a, k)] : [`1 ${v} = ${MESURES[`${v} ${u}`]} ${u}`, divise(a, MESURES[`${v} ${u}`])];
  }
  const n = q.map((x) => (typeof x === "string" && /^\(−/.test(x) ? -Number(x.slice(2, -1)) : x));
  if (n.length === 5) {
    const [a, s1, b, s2, c] = n;
    if (s2 === "×") return [T("Commence par la multiplication."), fois(b, c), faire(a, s1, b * c)];
    return [T("Commence par la division."), divise(a, b), faire(a / b, s2, c)];
  }
  return operation(...n);
}

/* ---------- Fractions, pourcentages et mesures ---------- */

const valeur = (x) => (x.f ? x.f[0] / x.f[1] : x);
function comparer([a, , b]) {
  const signe = ["<", "=", ">"][Math.sign(arrondi(valeur(a) - valeur(b))) + 1];
  if (a.f) {
    const [[n, d], [p, q]] = [a.f, b.f];
    if (d === q) return [T("Le nombre du bas est le même : compare ceux du haut."), `${n} ${signe} ${p}`];
    const c = (d * q) / pgcd(d, q);
    return [T("Mets le même nombre en bas."), ...(d === c ? [] : [`${n}/${d} = ${(n * c) / d}/${c}`]), ...(q === c ? [] : [`${p}/${q} = ${(p * c) / q}/${c}`]), `${(n * c) / d}/${c} ${signe} ${(p * c) / q}/${c}`];
  }
  if (Number.isInteger(a) && Number.isInteger(b)) return [T("Sur la ligne des nombres, le plus grand est à droite."), `${m(a)} ${signe} ${m(b)}`];
  return [T("Écris autant de chiffres après la virgule."), aligner(a, b).join(` ${signe} `)];
}
/** p % d'un nombre, en passant par la fraction la plus simple : 75 % = 3/4. */
function pourcent(p, n) {
  const g = pgcd(p, 100), [a, b] = [p / g, 100 / g];
  return [`${p} % = ${a}/${b}`, divise(n, b), ...(a > 1 ? [fois(n / b, a)] : [])];
}
const minutes = (x) => x.split(":").reduce((a, y) => a * 60 + Number(y), 0);
const heure = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
/** Avance d'heure pile en heure pile : « 14:40 → 15:00 : 20 min ». */
function avancer(de, a) {
  const l = [];
  for (let t = de; t < a;) { const suivant = Math.min(a, (Math.floor(t / 60) + 1) * 60); l.push([t, suivant]); t = suivant; }
  const lignes = l.map(([x, y]) => `${heure(x)} → ${heure(y)} : ${y - x} min`);
  return { lignes, total: l.length > 1 ? [additionner(l.map(([x, y]) => y - x))] : [] };
}
const horloge = (h, n) => [T("La petite aiguille donne l'heure : {h}.", { h }), n ? T("La grande aiguille est sur le {n}. Chaque nombre vaut 5 minutes.", { n: n / 5 }) : T("La grande aiguille est sur le 12 : l'heure est pile."), ...(n ? [fois(n / 5, 5)] : [])];
const compterTraits = ({ pas, reponse }) => {
  const n = Math.round(Math.abs(reponse) / pas);
  return [T("Chaque petit trait vaut {pas}.", { pas }), ...(n ? [reponse > 0 ? T("Pars de 0. Traits à compter vers la droite : {n}.", { n }) : T("Pars de 0. Traits à compter vers la gauche : {n}.", { n })] : [])];
};
const ANGLE = (d) => (d < 90 ? T("Cet angle est plus petit qu'un angle droit, qui mesure 90°.") : d > 90 ? T("Cet angle est plus grand qu'un angle droit, qui mesure 90°.") : T("Cet angle est exactement un angle droit : 90°."));
const TRIANGLE = T("Les trois angles d'un triangle font 180°.");

function suite(q, r) {
  const l = q.filter((x) => x !== ",").map((x) => (x === "?" ? r : x)), trou = q.filter((x) => x !== ",").indexOf("?"), avant = l[trou - 1], k = l[1] - l[0];
  if (l[2] - l[1] !== k) return [T("On multiplie par {k} à chaque fois.", { k: l[1] / l[0] }), fois(avant, l[1] / l[0])];
  return k > 0 ? [T("On ajoute {k} à chaque fois.", { k }), plus(avant, k)] : [T("On enlève {k} à chaque fois.", { k: -k }), moins(avant, -k)];
}
function equation(q) {
  const inverse = T("Fais l'opération inverse des deux côtés.");
  if (q[0] === "x") { const [, s, b, , c] = q; return [inverse, `x = ${s === "+" ? moins(c, b) : plus(c, b)}`]; }
  if (q.length === 4) return [inverse, `x = ${divise(q[3], q[0])}`];
  const [a, , , b, , c] = q;
  return [inverse, `${a}x = ${moins(c, b)}`, `x = ${divise(c - b, a)}`];
}
const moyenne = (l) => [additionner(l), divise(somme(l), l.length)];

/* ---------- Géométrie ---------- */

const FORMES = {
  carre: T("Le carré a quatre côtés égaux et quatre angles droits."), rectangle: T("Le rectangle a quatre angles droits, mais ses côtés ont deux longueurs différentes."),
  losange: T("Le losange a quatre côtés égaux, mais pas d'angle droit."), trapeze: T("Le trapèze a seulement deux côtés parallèles."),
  parallelogramme: T("Dans le parallélogramme, les côtés opposés sont parallèles, mais il n'a ni angle droit ni quatre côtés égaux."),
};
const retirer = (depart, l) => `${[depart, ...l].join(" − ")} = ${depart - somme(l)}`;
const racine = (n) => `√${n} = ${Math.sqrt(n)}`;
const petitCote = (c, b) => [T("Enlève le carré du côté connu au carré du grand côté."), `${c}² − ${b}² = ${c * c} − ${b * b} = ${c * c - b * b}`, racine(c * c - b * b)];
const lieu = (x, y) => `(${m(x)}, ${m(y)})`;
const AXES = T("Le premier nombre va de gauche à droite, le second de bas en haut.");

/* ---------- Algèbre ---------- */

/** Les termes d'une somme : « 3x² − 2x + 1 » donne [[3, "x²"], [-2, "x"], [1, ""]]. */
const termes = (e) => e.replaceAll("−", "+ −").replace(/^\+ /, "").split("+").map((x) => x.trim().replace(/− ?/, "-")).filter(Boolean).map((x) => { const [, n, v] = x.match(/^(-?\d*)(.*)$/); return [n === "" ? 1 : n === "-" ? -1 : Number(n), v]; });
const coef = (e, v) => somme(termes(e).filter((t) => t[1] === v).map((t) => t[0]));
const lireNombre = (x) => Number(String(x).replace("−", "-"));
const seul = ([c, v]) => ecrire([c, v]);
const entoure = (t) => (t[0] < 0 ? `(${seul(t)})` : seul(t));

function remplacer(e, x, lettre) {
  const dit = T("Remplace x par {x}.", { x: m(x) }), p = e.match(/^(\d+)\((.*)\)$/), rend = lettre ? `${lettre} = ` : "";
  if (p) { const b = coef(p[2], ""); return [dit, plus(x, b), `${rend}${fois(Number(p[1]), x + b)}`]; }
  const l = termes(e), v = l.map(([c, t]) => c * (t === "x²" ? x * x : t === "x" ? x : 1));
  const detail = l.filter(([c, t]) => t && !(t === "x" && c === 1)).map(([c, t]) => (t === "x²" ? `${c === 1 ? "" : `${m(c)} × `}${par(x)}² = ${m(c * x * x)}` : fois(c, x)));
  return [dit, ...detail, l.length > 1 ? `${rend}${enchainer(v)}` : detail.length ? "" : `${rend}${m(v[0])}`].filter(Boolean);
}
function reecrire(q, r) {
  const deux = /\)\(|\)²/;
  if (deux.test(q) || deux.test(r)) {
    const plat = deux.test(q) ? r : q, s = coef(plat, "x"), p = coef(plat, ""), plie = deux.test(q) ? q : r, l = [...plie.matchAll(/\(([^)]*)\)/g)].map((x) => coef(x[1], "")), [a, b] = l.length > 1 ? l : [l[0], l[0]];
    return deux.test(q) ? [T("Multiplie chaque terme par chaque terme."), T("Devant x, il y a la somme : {calcul}.", { calcul: plus(a, b) }), T("Le dernier nombre est le produit : {calcul}.", { calcul: fois(a, b) })]
      : [T("Cherche deux nombres : leur somme est {s} et leur produit est {p}.", { s: m(s), p: m(p) }), plus(a, b), fois(a, b)];
  }
  const p = q.match(/^(\w+)\((.*)\)$/);
  if (p) {
    const l = termes(p[2]), dehors = p[1];
    return [T("Multiplie chaque terme de la parenthèse par {a}.", { a: dehors }), ...l.map((t) => `${dehors} × ${entoure(t)} = ${seul(dehors === "x" ? [t[0], t[1] ? "x²" : "x"] : [t[0] * Number(dehors), t[1]])}`)];
  }
  const inverse = r.match(/^(\d+)\((.*)\)$/);
  if (inverse) return [T("Les deux termes se divisent par {a}.", { a: inverse[1] }), ...termes(q).map((t) => `${seul(t)} ÷ ${inverse[1]} = ${seul([t[0] / Number(inverse[1]), t[1]])}`)];
  return [T("Additionne ensemble les termes de même sorte."), ...["x²", "x", ""].map((v) => termes(q).filter((t) => t[1] === v)).filter((l) => l.length > 1).map((l) => `${ecrire(...l)} = ${ecrire([somme(l.map((t) => t[0])), l[0][1]])}`)];
}
function resoudre(eq) {
  const [g, d] = eq.split(" = "), p = g.match(/^(\d+)\((.*)\)$/), a = p ? Number(p[1]) : coef(g, "x"), b = p ? a * coef(p[2], "") : coef(g, ""), c = coef(d, "x"), e = coef(d, "");
  const l = [];
  if (p) l.push(`${ecrire([a, "x"], [b, ""])} = ${d}`);
  if (c) l.push(`${ecrire([a - c, "x"], [b, ""])} = ${m(e)}`);
  if (b) l.push(`${ecrire([a - c, "x"])} = ${m(e - b)}`);
  if (a - c !== 1) l.push(`x = ${divise(e - b, a - c)}`);
  return [T("Fais la même chose des deux côtés jusqu'à ce que x soit seul."), ...l];
}
const RETOURNE = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
function inequation(q) {
  const [g, s, d] = q.split(/ ([<>≤≥]) /), a = coef(g, "x"), b = coef(g, ""), r = lireNombre(d) - b;
  return [...(a === 1 ? [] : [`${ecrire([a, "x"])} ${s} ${m(r)}`]), a < 0 ? T("On divise par un nombre négatif : le signe se retourne.") : T("Fais l'opération inverse des deux côtés."), `x ${a < 0 ? RETOURNE[s] : s} ${m(r / a)}`];
}
function systeme([l1, l2], voulu) {
  const [[g1, s], [g2, t]] = [l1, l2].map((l) => l.split(" = ")), a = coef(g1, "x"), k = coef(g2, "y"), S = lireNombre(s), R = lireNombre(t), c = 1 - k * a, x = (R - k * S) / c;
  return [T("Dans la première égalité, laisse y seul. Mets ensuite le résultat dans la seconde."), `y = ${ecrire([S, ""], [-a, "x"])}`, `${ecrire([c, "x"], [k * S, ""])} = ${m(R)}`, `x = ${divise(R - k * S, c)}`, ...(voulu === "y" ? [`y = ${moins(S, a * x)}`] : [])];
}
const pente = (a) => (a > 0 ? T("Quand x avance de 1, y monte de {n} : la pente est {a}.", { n: a, a }) : T("Quand x avance de 1, y descend de {n} : la pente est {a}.", { n: -a, a }));

/* ---------- Statistiques ---------- */

const liste = (v, unite = "") => v.noms.flatMap((nom, k) => [...(k ? ["·"] : []), nom, `${m(v.valeurs[k])}${unite}`]);
const de = (v, nom, cle = "valeurs") => v[cle][v.noms.findIndex((x) => x.cle === nom.cle)];
const ecart = (a, b) => moins(Math.max(a, b), Math.min(a, b));
const chance = (n, d) => `${n}/${d}${pgcd(n, d) > 1 ? ` = ${n / pgcd(n, d)}/${d / pgcd(n, d)}` : ""}`;
const VOULUS = (l) => T("Résultats voulus : {l}.", { l: l.join(", ") });
const compter = (n) => Array.from({ length: n }, (_, i) => i + 1);
const MULTIPLIER = T("Pour chaque premier choix, tous les choix suivants sont possibles : on multiplie.");

/** Par question écrite en phrase, sinon par consigne : (exercice, valeurs) → lignes. */
export const MATHS = {
  ...NOMBRES, ...SUITE, ...AUTRES, ...ENCORE, ...EXTRA, ...BIS, ...TER, ...QUATER, ...QUINQUIES, ...SEXIES,
  "Calcule": (x) => calculer(x.question),
  "Associe les paires": (x, v, paire) => (paire ? calculer(paire) : []),
  "Il y a {a} boîtes de {b} crayons. Combien de crayons en tout ?": (x, v) => [T("On compte {a} fois {b}.", v), fois(v.a, v.b)],
  "{total} biscuits sont partagés entre {a} amis. Combien chacun en reçoit-il ?": (x, v) => [T("Partager en parts égales, c'est diviser."), divise(v.total, v.a)],
  "Un livre a {total} pages. Nina en a lu {b}. Combien lui en reste-t-il ?": (x, v) => [T("Enlève les pages déjà lues."), moins(v.total, v.b)],
  "Tom marche {a} minutes le matin et {b} minutes le soir. Combien de minutes marche-t-il en tout ?": (x, v) => [T("Réunis les deux durées."), plus(v.a, v.b)],
  "Léa a {total} $. Elle achète {a} cahiers à {b} $ chacun. Combien d'argent lui reste-t-il ?": (x, v) => [T("Calcule d'abord le prix de tous les cahiers."), fois(v.a, v.b), moins(v.total, v.a * v.b)],
  "Hugo remplit {a} sacs de {b} pommes. Il reste {c} pommes. Combien y avait-il de pommes ?": (x, v) => [T("Compte les pommes des sacs, puis ajoute le reste."), fois(v.a, v.b), plus(v.a * v.b, v.c)],
  "Quelle fraction est coloriée ?": ({ visuel: v }) => [T("Parts en tout : {d}. C'est le nombre du bas.", { d: v.d }), T("Parts coloriées : {n}. C'est le nombre du haut.", { n: v.n })],
  "Colorie cette fraction": (x) => [T("Le nombre du bas compte toutes les parts : {d}.", { d: x.d }), T("Le nombre du haut compte les parts à colorier : {n}.", { n: x.n })],
  "Quelle fraction est égale à celle-ci ?": (x) => { const [n, d] = x.question[0].f, k = x.attendu.f[0] / n; return [T("Multiplie le haut et le bas par {k}.", { k }), fois(n, k), fois(d, k)]; },
  "Trouve le nombre qui manque": (x) => { const [n, d] = x.question[0].f, k = x.question[2].f[1] / d; return [T("Multiplie le haut et le bas par {k}.", { k }), fois(d, k), fois(n, k)]; },
  "Quel signe convient ?": (x) => comparer(x.question),
  "Range du plus petit au plus grand": (x) => (x.valeurs[0].f ? [T("Divise le haut par le bas pour comparer."), ...x.valeurs.map((y) => { const v = arrondi(valeur(y)); return `${frac(y)} ${Math.abs(v - valeur(y)) < 1e-9 ? "=" : "≈"} ${v}`; })] : [T("Écris autant de chiffres après la virgule."), aligner(...x.valeurs).join(" < ")]),
  "Place ce nombre sur la ligne": (x) => compterTraits(x),
  "Quel pourcentage est colorié ?": ({ visuel: v }) => [T("La grille a 100 carrés. Carrés coloriés : {n}.", { n: v.n }), `${v.n}/100 = ${v.n} %`],
  "{p} % de {n}": (x, v) => pourcent(v.p, v.n),
  "Quelle fraction est égale à ce pourcentage ?": (x) => { const p = parseFloat(x.question[0]), k = pgcd(p, 100); return [`${p} % = ${p}/100`, T("Divise le haut et le bas par {k}.", { k }), `${p}/100 = ${p / k}/${100 / k}`]; },
  "Quelle heure est-il ?": ({ visuel: v }) => horloge(v.heures, v.minutes),
  "Règle l'horloge": (x) => horloge(x.heures, x.minutes),
  "{h} h = ? min": (x, v) => ["1 h = 60 min", fois(v.h, 60)],
  "{h} h {m} min = ? min": (x, v) => ["1 h = 60 min", fois(v.h, 60), plus(v.h * 60, v.m)],
  "Le film va de {a} à {b}. Combien de minutes dure-t-il ?": (x, v) => { const l = avancer(minutes(v.a), minutes(v.b)); return [T("Avance d'une heure pile à la suivante."), ...l.lignes, ...l.total]; },
  "Le train part à {a}. Le trajet dure {n} minutes. À quelle heure arrive-t-il ?": (x, v) => { const l = avancer(minutes(v.a), minutes(v.a) + v.n); return [T("Avance d'une heure pile à la suivante."), ...l.lignes, ...l.total]; },
  "Combien de centimètres mesure le crayon ?": (x) => [T("Pars de 0 et lis le nombre au bout du crayon."), ...(Number.isInteger(x.reponse) ? [] : [T("Chaque petit trait vaut {pas}.", { pas: 0.1 })])],
  "Quel est le tour de ce rectangle, en centimètres ?": ({ visuel: v }) => [T("Additionne les quatre côtés."), additionner([v.l, v.h, v.l, v.h])],
  "Quelle est l'aire de ce rectangle, en carrés ?": ({ visuel: v }) => [T("Multiplie la longueur par la largeur."), fois(v.l, v.h)],
  "Le tour d'un carré est {a}. Combien mesure un côté ?": (x, v) => [T("Un carré a quatre côtés égaux."), divise(v.a, 4)],
  "L'aire d'un rectangle est {a}. Sa longueur est {l}. Quelle est sa largeur ?": (x, v) => [T("L'aire est la longueur fois la largeur. Fais donc une division."), divise(v.a, v.l)],
  "Quel est ce genre d'angle ?": ({ visuel: v }) => [ANGLE(v.degres)],
  "Combien mesure cet angle, à peu près ?": ({ visuel: v }) => [ANGLE(v.degres), T("Il mesure environ {d}°.", { d: v.degres })],
  "Un triangle a un angle de {a}° et un angle de {b}°. Combien mesure le troisième ?": (x, v) => [TRIANGLE, retirer(180, [v.a, v.b])],
  "Quel nombre manque dans cette suite ?": (x) => suite(x.question, x.reponse),
  "Combien vaut x ?": (x) => equation(x.question),
  "Quelle est la moyenne de ces nombres ?": (x) => [T("Additionne tout, puis divise par la quantité de nombres."), ...moyenne(nombres(x.question))],
  "Quel nombre est au milieu quand on les range ?": (x) => [T("Range les nombres, puis prends celui du milieu."), tri(nombres(x.question)).join(", ")],
  "Tu prends une bille sans regarder. Quelle couleur est la plus probable ?": ({ visuel: v }) => [T("Violettes : {a}. Jaunes : {b}.", { a: v.violettes, b: v.jaunes }), T("La couleur la plus nombreuse est la plus probable.")],
  "Quelle est la chance de prendre une bille violette ?": ({ visuel: v }) => [T("Violettes : {a}. Jaunes : {b}.", { a: v.violettes, b: v.jaunes }), plus(v.violettes, v.jaunes), T("Mets les violettes en haut et le total en bas : {f}.", { f: `${v.violettes}/${v.violettes + v.jaunes}` })],
  // Géométrie
  "Quelle est cette figure ?": ({ visuel: v }) => [T("Compte les côtés : il y en a {n}.", { n: v.cotes })],
  "Combien de côtés a cette figure ?": ({ visuel: v }) => [T("Compte les côtés un par un, en partant d'un sommet : {n}.", { n: v.cotes })],
  "Quel est le nom le plus précis de cette figure ?": ({ visuel: v }) => [FORMES[v.forme]],
  "Combien font tous les angles de cette figure, en degrés ?": ({ visuel: v }) => [T("Un triangle fait 180°. Chaque côté de plus ajoute 180°."), `(${v.cotes} − 2) × 180 = ${(v.cotes - 2) * 180}`],
  "Combien de degrés mesure l'angle marqué « ? » ?": ({ visuel: v }) => (v.type === "angle-plat" ? [T("Deux angles posés sur une ligne droite font 180°."), retirer(180, [v.degres])] : [TRIANGLE, retirer(180, v.angles.slice(0, 2))]),
  "Un quadrilatère a des angles de {a}°, {b}° et {c}°. Combien mesure le quatrième ?": (x, v) => [T("Les quatre angles d'un quadrilatère font 360°."), retirer(360, [v.a, v.b, v.c])],
  "Un triangle a deux angles égaux. Le troisième mesure {a}°. Combien mesure chacun des deux autres ?": (x, v) => [TRIANGLE, moins(180, v.a), divise(180 - v.a, 2)],
  "Quelle est l'aire de cette figure, en centimètres carrés ?": ({ visuel: v }) => (v.type === "triangle" ? [T("Multiplie la base par la hauteur, puis prends la moitié."), fois(v.base, v.hauteur), divise(v.base * v.hauteur, 2)] : [T("Calcule le grand rectangle, puis enlève le coin vide."), fois(v.l, v.h), fois(v.x, v.y), moins(v.l * v.h, v.x * v.y)]),
  "L'aire d'un triangle est {a} cm². Sa base mesure {b} cm. Quelle est sa hauteur, en centimètres ?": (x, v) => [T("Double l'aire, puis divise par la base."), fois(v.a, 2), divise(v.a * 2, v.b)],
  "Combien mesure le rayon de ce cercle, en centimètres ?": ({ visuel: v }) => [T("Le rayon est la moitié du diamètre."), divise(v.rayon * 2, 2)],
  "Combien mesure le diamètre de ce cercle, en centimètres ?": ({ visuel: v }) => [T("Le diamètre vaut deux rayons."), fois(2, v.rayon)],
  "Quel est le tour de ce cercle, en centimètres ? Prends 3,14 pour π": ({ visuel: v }) => [T("Le tour vaut π × diamètre."), ...(v.diametre ? [] : [fois(2, v.rayon)]), fois(3.14, v.rayon * 2)],
  "Quelle est l'aire de ce disque, en centimètres carrés ? Prends 3,14 pour π": ({ visuel: v }) => [T("L'aire vaut π × rayon × rayon."), ...(v.diametre ? [divise(v.rayon * 2, 2)] : []), fois(v.rayon, v.rayon), fois(3.14, v.rayon ** 2)],
  "Le tour d'un cercle mesure {a} cm. Combien mesure son diamètre, en centimètres ? Prends 3,14 pour π.": (x, v) => [T("Le tour vaut π × diamètre. Fais donc une division."), divise(v.a, 3.14)],
  "Combien mesure le côté marqué « ? », en centimètres ?": ({ visuel: v }) => (v.cache === "c" ? [T("Le carré du grand côté est la somme des carrés des deux autres."), `${v.a}² + ${v.b}² = ${v.a ** 2} + ${v.b ** 2} = ${v.c ** 2}`, racine(v.c ** 2)] : petitCote(v.c, v.b)),
  "Une échelle de {c} m est appuyée contre un mur. Son pied est à {a} m du mur. À quelle hauteur touche-t-elle le mur, en mètres ?": (x, v) => [T("L'échelle est le grand côté d'un triangle rectangle."), ...petitCote(v.c, v.a)],
  "Quel est le volume de cette boîte, en centimètres cubes ?": ({ visuel: v }) => [T("Multiplie la longueur, la largeur et la hauteur."), fois(v.l, v.p), fois(v.l * v.p, v.h)],
  "Une boîte a un volume de {v} cm³. Sa base mesure {l} cm sur {p} cm. Quelle est sa hauteur, en centimètres ?": (x, v) => [T("Calcule la base, puis divise le volume par la base."), fois(v.l, v.p), divise(v.v, v.l * v.p)],
  "Combien de faces a un cube ?": () => [T("Pense à un dé : ses faces vont de 1 à 6.")],
  "Combien d'arêtes a un cube ?": () => [T("Il y en a quatre en haut, quatre en bas et quatre debout."), additionner([4, 4, 4])],
  "Combien de sommets a un cube ?": () => [T("Il y en a quatre en haut et quatre en bas."), plus(4, 4)],
  "Place le point {p}": (x) => [AXES, `x = ${m(x.x)}`, `y = ${m(x.y)}`],
  "Quelles sont les coordonnées du point A ?": ({ visuel: v }) => [AXES, `x = ${m(v.points[0][0])}`, `y = ${m(v.points[0][1])}`],
  "Place le point au milieu de A et B": ({ points: [[a, b], [c, d]] }) => [T("Prends la moyenne de chaque coordonnée."), ...[[a, c], [b, d]].map(([u, v], k) => `${"xy"[k]} = (${m(u)} + ${par(v)}) ÷ 2 = ${m((u + v) / 2)}`)],
  "La ligne pointillée est un miroir. Place le reflet du point A": ({ points: [[a, b]], axe }) => [T("Le reflet est aussi loin de la ligne, mais de l'autre côté."), T("Cases entre A et la ligne : {n}.", { n: Math.abs(axe.x === undefined ? b - axe.y : a - axe.x) })],
  "Déplace le point A de {a} vers la droite et de {b} vers le haut": ({ points: [[a, b]] }, v, p, c) => [T("Vers la droite et vers le haut, on ajoute."), `x = ${plus(a, c.a)}`, `y = ${plus(b, c.b)}`],
  "Déplace le point A de {a} vers la gauche et de {b} vers le bas": ({ points: [[a, b]] }, v, p, c) => [T("Vers la gauche et vers le bas, on enlève."), `x = ${moins(a, c.a)}`, `y = ${moins(b, c.b)}`],
  "Fais faire un demi-tour au point A autour du point O": ({ points: [[a, b]] }) => [T("Un demi-tour autour de O change le signe des deux nombres."), `${lieu(a, b)} → ${lieu(-a || 0, -b || 0)}`],
  // Algèbre
  "Si x = {x}, combien vaut {e} ?": (x, v) => remplacer(v.e, lireNombre(v.x)),
  "Si y = {e}, combien vaut y quand x = {x} ?": (x, v) => remplacer(v.e, lireNombre(v.x), "y"),
  "Quelle écriture est égale à celle-ci ?": (x) => reecrire(x.question[0], x.attendu),
  "Trouve la valeur de x": (x) => resoudre(x.question[0]),
  "Quelle réponse dit la même chose ?": (x) => inequation(x.question[0]),
  "Quel nombre peut remplacer x ?": (x) => { const l = inequation(x.question[0]); return [...l, l.at(-1).replace("x", m(x.attendu))]; },
  "Quelle est la pente de cette droite ?": ({ visuel: { droite: [a] } }) => [pente(a)],
  "Quelle est l'équation de cette droite ?": ({ visuel: { droite: [a, b] } }) => [pente(a), T("La droite coupe l'axe vertical en {b}.", { b })],
  "Ces deux égalités sont vraies. Combien vaut x ?": ({ visuel: v }) => systeme(v.lignes, "x"),
  "Ces deux égalités sont vraies. Combien vaut y ?": ({ visuel: v }) => systeme(v.lignes, "y"),
  "Deux nombres font {s} ensemble. L'un vaut {d} de plus que l'autre. Quel est le plus grand ?": (x, v) => [T("Ajoute l'écart au total : tu obtiens deux fois le plus grand."), plus(v.s, v.d), divise(v.s + v.d, 2)],
  // Statistiques
  "Quelle valeur montre la barre « {nom} » ?": ({ visuel }, v, p, c) => [T("Chaque ligne vaut {pas}.", { pas: visuel.pas }), T("Le haut de la barre arrive à {n}.", { n: de(visuel, c.nom) })],
  "Quel est le total des quatre barres ?": ({ visuel: v }) => [liste(v), additionner(v.valeurs)],
  "Quelle est la différence entre « {a} » et « {b} » ?": ({ visuel }, v, p, c) => [T("Enlève la plus petite valeur à la plus grande."), ecart(de(visuel, c.a), de(visuel, c.b))],
  "Quelle est la moyenne des quatre barres ?": ({ visuel: v }) => [T("Additionne tout, puis divise par la quantité de nombres."), ...moyenne(v.valeurs)],
  "Quelle barre est la plus haute ?": ({ visuel: v }) => [liste(v)],
  "Quel pourcentage manque ?": ({ visuel: v }) => [T("Toutes les parts ensemble font 100 %."), retirer(100, v.parts.filter((_, k) => k !== v.cache))],
  "{n} personnes ont répondu. Combien ont choisi « {nom} » ?": ({ visuel }, v, p, c) => pourcent(de(visuel, c.nom, "parts"), c.n),
  "Quel pourcentage font « {a} » et « {b} » ensemble ?": ({ visuel }, v, p, c) => [T("Additionne les deux parts."), plus(de(visuel, c.a, "parts"), de(visuel, c.b, "parts"))],
  "Quelle est la température ce jour-là : {jour} ?": ({ visuel }, v, p, c) => [T("Monte du jour jusqu'au point, puis lis à gauche : {n}°.", { n: de(visuel, c.jour) })],
  "Quel jour fait-il le plus chaud ?": ({ visuel: v }) => [T("Cherche le point le plus haut."), liste(v, "°")],
  "Quel jour fait-il le plus froid ?": ({ visuel: v }) => [T("Cherche le point le plus bas."), liste(v, "°")],
  "Quel est l'écart de température entre ces deux jours : {a} et {b} ?": ({ visuel }, v, p, c) => [T("Enlève la plus petite valeur à la plus grande."), ecart(de(visuel, c.a), de(visuel, c.b))],
  "Quand la température monte-t-elle le plus ?": ({ visuel: v }) => [liste(v, "°"), T("La plus grande hausse est de {n}°.", { n: Math.max(...v.valeurs.slice(1).map((x, k) => x - v.valeurs[k])) })],
  "Quelle est l'étendue de ces nombres ?": (x) => { const l = nombres(x.question); return [T("Enlève le plus petit nombre au plus grand."), moins(Math.max(...l), Math.min(...l))]; },
  "Quel nombre revient le plus souvent ?": (x) => { const l = tri(nombres(x.question)); return [T("Range les nombres : les mêmes se retrouvent côte à côte."), l.join(", "), T("{n} apparaît {k} fois.", { n: x.reponse, k: l.filter((y) => y === x.reponse).length })]; },
  "Quelle est la médiane de ces quatre nombres ?": (x) => { const l = tri(nombres(x.question)); return [T("Range les nombres. La médiane est entre les deux du milieu."), l.join(", "), `(${l[1]} + ${l[2]}) ÷ 2 = ${m((l[1] + l[2]) / 2)}`]; },
  "La moyenne de {n} nombres est {m}. Quel est leur total ?": (x, v) => [T("Le total vaut la moyenne fois la quantité de nombres."), fois(v.n, v.m)],
  "{a} élèves ont {x} points et {b} élèves ont {y} points. Quelle est la moyenne des élèves ?": (x, v) => [T("Calcule le total des points, puis divise par le nombre d'élèves."), fois(v.a, v.x), fois(v.b, v.y), `(${v.a * v.x} + ${v.b * v.y}) ÷ ${v.a + v.b} = ${m(x.reponse)}`],
  "Après {n} parties, Tom a une moyenne de {m} points. Il marque {p} points à la partie suivante. Quelle est sa nouvelle moyenne ?": (x, v) => [T("Retrouve d'abord le total des points."), fois(v.n, v.m), plus(v.n * v.m, v.p), divise(v.n * v.m + v.p, v.n + 1)],
  "Tu as {a} chandails et {b} pantalons. Combien de tenues différentes peux-tu faire ?": (x, v) => [MULTIPLIER, fois(v.a, v.b)],
  "Un menu propose {a} entrées, {b} plats et {c} desserts. Combien de repas différents y a-t-il ?": (x, v) => [MULTIPLIER, fois(v.a, v.b), fois(v.a * v.b, v.c)],
  "De combien de façons {n} personnes peuvent-elles se mettre en file ?": (x, v) => [T("Il y a {n} choix pour la première place, puis un de moins à chaque place.", { n: v.n }), `${compter(v.n).reverse().join(" × ")} = ${x.reponse}`],
  "{n} personnes se serrent toutes la main une fois. Combien y a-t-il de poignées de main ?": (x, v) => [T("Chaque personne serre {k} mains, mais chaque poignée est alors comptée deux fois.", { k: v.n - 1 }), fois(v.n, v.n - 1), divise(v.n * (v.n - 1), 2)],
  "Un code a {n} chiffres, chacun de 0 à 9. Combien de codes différents y a-t-il ?": (x, v) => [T("Il y a 10 choix pour chaque chiffre."), `${Array(v.n).fill(10).join(" × ")} = ${10 ** v.n}`],
  "Tu lances un dé à six faces. Quelle est la chance d'obtenir plus de {n} ?": (x, v) => [VOULUS(compter(6).filter((k) => k > v.n)), T("Il y a 6 résultats possibles."), chance(6 - v.n, 6)],
  "Il y a {p} % de chance qu'il pleuve. Quelle est la chance, en pourcentage, qu'il ne pleuve pas ?": (x, v) => [T("Les deux chances font 100 % ensemble."), moins(100, v.p)],
  "Tu lances un dé à six faces {n} fois. Combien de fois peux-tu t'attendre à obtenir un 6 ?": (x, v) => [T("En moyenne, un 6 sort une fois sur six."), divise(v.n, 6)],
  "Tu lances {n} pièces de monnaie. Quelle est la chance qu'elles tombent toutes sur pile ?": (x, v) => [T("Chaque pièce a une chance sur deux de tomber sur pile."), `${Array(v.n).fill("1/2").join(" × ")} = 1/${2 ** v.n}`],
  "Tu lances deux dés à six faces. Quelle est la chance que le total soit {n} ?": (x, v) => { const l = compter(6).filter((k) => v.n - k >= 1 && v.n - k <= 6).map((k) => `${k} + ${v.n - k}`); return [VOULUS(l), T("Il y a 6 × 6 = 36 résultats possibles."), chance(l.length, 36)]; },
};
