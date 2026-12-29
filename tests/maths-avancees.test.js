// Géométrie, algèbre et statistiques : chaque réponse est recalculée par un autre chemin que celui du cours.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_AVANCEES } from "../src/maths-avancees.js";

const hasard = (graine) => () => { graine = (graine * 1664525 + 1013904223) % 4294967296; return graine / 4294967296; };
const proche = (a, b) => Math.abs(a - b) < 1e-6;
/** Donne la valeur d'une écriture comme « 3(x − 2) + x² » pour des lettres données. */
function valeur(texte, lettres = {}) {
  const code = texte.replaceAll("−", "-").replaceAll("²", "**2").replace(/(\d)(?=[xy(])/g, "$1*").replace(/([xy)])(?=\()/g, "$1*").replace(/-([xy])/g, "-1*$1");
  return Function("x", "y", `return ${code}`)(lettres.x, lettres.y);
}
const ESSAIS = [-7, -3.5, -1, 0, 1, 2, 5.5, 11];
const egales = (a, b) => ESSAIS.every((x) => proche(valeur(a, { x }), valeur(b, { x })));
const COMPARE = { "<": (a, b) => a < b, ">": (a, b) => a > b, "≤": (a, b) => a <= b, "≥": (a, b) => a >= b };
/** Vrai ou faux : l'inégalité pour ce x. */
const inegalite = (texte, x) => { const [a, s, b] = texte.split(/ ([<>≤≥]) /); return COMPARE[s](valeur(a, { x }), valeur(b, { x })); };
const nombres = (q) => q.filter((x) => typeof x === "number");
const cas = (n, de, compte) => { let bons = 0; const total = de ** n; for (let k = 0; k < total; k++) { const l = Array.from({ length: n }, (_, i) => (Math.floor(k / de ** i) % de) + 1); if (compte(l)) bons++; } return bons / total; };
const permutations = (n) => (n < 2 ? 1 : Array.from({ length: n }, () => permutations(n - 1)).reduce((a, b) => a + b));
/** L'aire d'un polygone par ses sommets. */
const surface = (s) => Math.abs(s.reduce((t, [x, y], k) => { const [u, v] = s[(k + 1) % s.length]; return t + x * v - u * y; }, 0)) / 2;

/** Par texte de question ou, sans question, par consigne : la réponse recalculée. */
const REGLES = [
  [/^Combien font tous les angles/, (x) => { let t = 0; for (let k = 2; k < x.visuel.cotes; k++) t += 180; return t; }],
  [/^Combien de côtés/, (x) => x.visuel.cotes],
  [/^Combien de degrés/, ({ visuel: v }) => 180 - (v.type === "angle-plat" ? v.degres : v.angles[0] + v.angles[1])],
  [/^Un quadrilatère/, (x, v) => 360 - (v.a + v.b + v.c)],
  [/deux angles égaux/, (x, v) => { for (let n = 1; n < 90; n++) if (n + n + v.a === 180) return n; }],
  [/^L'aire d'un triangle est/, (x, v) => { for (let n = 1; n < 99; n++) if (n * v.b === 2 * v.a) return n; }],
  [/^Quelle est l'aire de cette figure/, ({ visuel: v }) => (v.type === "triangle" ? surface([[0, 0], [v.base, 0], [1, v.hauteur]]) : surface([[0, 0], [v.l, 0], [v.l, v.h - v.y], [v.l - v.x, v.h - v.y], [v.l - v.x, v.h], [0, v.h]]))],
  [/^Combien mesure le rayon/, ({ visuel: v }) => { assert.ok(v.diametre); return v.rayon; }],
  [/^Combien mesure le diamètre/, ({ visuel: v }) => { assert.ok(!v.diametre); return v.rayon + v.rayon; }],
  [/^Le tour d'un cercle/, (x, v) => v.a / 3.14],
  [/^Quelle est l'aire de ce disque/, ({ visuel: v }) => 3.14 * v.rayon ** 2],
  [/^Quel est le tour de ce cercle/, ({ visuel: v }) => 3.14 * (v.rayon + v.rayon)],
  [/^Une échelle/, (x, v) => Math.sqrt(v.c ** 2 - v.a ** 2)],
  [/^Combien mesure le côté marqué/, ({ visuel: v }) => (v.cache === "c" ? Math.hypot(v.a, v.b) : Math.sqrt(v.c ** 2 - v.b ** 2))],
  [/^Combien de faces/, () => 6], [/^Combien d'arêtes/, () => 12], [/^Combien de sommets/, () => 8],
  [/^Une boîte/, (x, v) => v.v / v.l / v.p],
  [/^Quel est le volume/, ({ visuel: v }) => v.l * v.p * v.h],
  [/^Si x =/, (x, v) => valeur(v.e, { x: valeur(v.x) })],
  [/^Si y =/, (x, v) => valeur(v.e, { x: valeur(v.x) })],
  [/^Deux nombres/, (x, v) => { for (let n = 0; n < 99; n++) if (n + n - v.d === v.s) return n; }],
  [/^Quelle valeur montre/, (x, v, c) => x.visuel.valeurs[x.visuel.noms.findIndex((n) => n.cle === c.nom.cle)]],
  [/^Quel est le total des quatre/, (x) => x.visuel.valeurs.reduce((a, b) => a + b)],
  [/^Quelle est la moyenne des quatre/, (x) => x.visuel.valeurs.reduce((a, b) => a + b) / 4],
  [/^(Quelle est la différence entre|Quel est l'écart)/, (x, v, c) => { const de = (n) => x.visuel.valeurs[x.visuel.noms.findIndex((m) => m.cle === n.cle)]; return Math.abs(de(c.a) - de(c.b)); }],
  [/^Quel pourcentage manque/, ({ visuel: v }) => 100 - v.parts.filter((_, k) => k !== v.cache).reduce((a, b) => a + b)],
  [/personnes ont répondu/, (x, v, c) => c.n * x.visuel.parts[x.visuel.noms.findIndex((m) => m.cle === c.nom.cle)] / 100],
  [/^Quel pourcentage font/, (x, v, c) => { const de = (n) => x.visuel.parts[x.visuel.noms.findIndex((m) => m.cle === n.cle)]; return de(c.a) + de(c.b); }],
  [/^Quelle est la température/, (x, v, c) => x.visuel.valeurs[x.visuel.noms.findIndex((m) => m.cle === c.jour.cle)]],
  [/^Quelle est l'étendue/, (x) => Math.max(...nombres(x.question)) - Math.min(...nombres(x.question))],
  [/^Quel nombre revient/, (x) => { const l = nombres(x.question), n = (v) => l.filter((y) => y === v).length, max = Math.max(...l.map(n)), bons = [...new Set(l.filter((v) => n(v) === max))]; assert.equal(bons.length, 1); return bons[0]; }],
  [/^Quelle est la médiane/, (x) => { const l = nombres(x.question); assert.equal(l.length, 4); return (l.reduce((a, b) => a + b) - Math.max(...l) - Math.min(...l)) / 2; }],
  [/^La moyenne de/, (x, v) => Array(v.n).fill(v.m).reduce((a, b) => a + b)],
  [/élèves ont/, (x, v) => { const l = [...Array(v.a).fill(v.x), ...Array(v.b).fill(v.y)]; return l.reduce((a, b) => a + b) / l.length; }],
  [/^Après/, (x, v) => { const l = [...Array(v.n).fill(v.m), v.p]; return l.reduce((a, b) => a + b) / l.length; }],
  [/chandails/, (x, v) => v.a * v.b], [/menu/, (x, v) => v.a * v.b * v.c],
  [/se mettre en file/, (x, v) => permutations(v.n)],
  [/serrent/, (x, v) => { let t = 0; for (let a = 0; a < v.n; a++) for (let b = a + 1; b < v.n; b++) t++; return t; }],
  [/^Un code/, (x, v) => Number("9".repeat(v.n)) + 1],
  [/plus de \{n\}/, (x, v) => cas(1, 6, ([a]) => a > v.n)],
  [/qu'il pleuve/, (x, v) => 100 - v.p],
  [/t'attendre/, (x, v) => v.n / 6],
  [/sur pile/, (x, v) => cas(v.n, 2, (l) => l.every((a) => a === 1))],
  [/deux dés/, (x, v) => cas(2, 6, ([a, b]) => a + b === v.n)],
];
const POLYGONES = { 3: "Triangle", 4: "Quadrilatère", 5: "Pentagone", 6: "Hexagone", 8: "Octogone" };
const QUADRILATERES = { carre: "Carré", rectangle: "Rectangle", losange: "Losange", trapeze: "Trapèze", parallelogramme: "Parallélogramme" };

/** Les questions à choix où il faut juger chaque option : une seule doit convenir. */
const JUGES = [
  [/^Quelle est cette figure/, (o, x) => o.cle === POLYGONES[x.visuel.cotes]],
  [/^Quel est le nom le plus précis/, (o, x) => o.cle === QUADRILATERES[x.visuel.forme]],
  [/^Quelles sont les coordonnées/, (o, x) => o === `(${x.visuel.points[0].slice(0, 2).map((n) => String(n).replace("-", "−")).join(", ")})`],
  [/^Quelle écriture/, (o, x) => egales(o, x.question[0])],
  [/^Quelle réponse dit/, (o, x) => ESSAIS.concat(Array.from({ length: 61 }, (_, k) => k / 2 - 5)).every((n) => inegalite(o, n) === inegalite(x.question[0], n))],
  [/^Quel nombre peut remplacer/, (o, x) => inegalite(x.question[0], o)],
  [/^Quelle est l'équation/, (o, { visuel: { droite: [a, b] } }) => ESSAIS.every((n) => proche(valeur(o.replace("y = ", ""), { x: n }), a * n + b))],
  [/^Quelle est la pente/, (o, { visuel: { droite: [a, b] } }) => o === (a * 9 + b) - (a * 8 + b)],
  [/^Quelle barre/, (o, { visuel: v }) => v.valeurs[v.noms.findIndex((n) => n.cle === o.cle)] === Math.max(...v.valeurs)],
  [/le plus chaud/, (o, { visuel: v }) => v.valeurs[v.noms.findIndex((n) => n.cle === o.cle)] === Math.max(...v.valeurs)],
  [/le plus froid/, (o, { visuel: v }) => v.valeurs[v.noms.findIndex((n) => n.cle === o.cle)] === Math.min(...v.valeurs)],
  [/monte-t-elle/, (o, { visuel: v }) => { const k = v.noms.findIndex((n) => n.cle === o[0].cle), s = v.valeurs.slice(1).map((n, i) => n - v.valeurs[i]); assert.equal(o[2].cle, v.noms[k + 1].cle); return s[k] === Math.max(...s); }],
];

/** La place attendue d'un point, à partir de la consigne. */
function placer(x) {
  const [[a, b] = [], [c, d] = []] = x.points ?? [], cle = x.consigne.cle, v = x.consigne.valeurs;
  if (/^Place le point \{p\}/.test(cle)) return v.p.replaceAll("−", "-").match(/-?\d+/g).map(Number);
  if (/milieu/.test(cle)) return [a + (c - a) / 2, b + (d - b) / 2];
  if (/demi-tour/.test(cle)) return [c * 2 - a, d * 2 - b];
  if (/droite/.test(cle)) return [a + v.a, b + v.b];
  if (/gauche/.test(cle)) return [a - v.a, b - v.b];
  if (/miroir/.test(cle)) return x.axe.x === undefined ? [a, x.axe.y - (b - x.axe.y)] : [x.axe.x - (a - x.axe.x), b];
}

for (const [section, unites] of SECTIONS_AVANCEES) test(`${section} : chaque réponse est juste, et la seule`, () => {
  const ids = new Set(unites.map((u) => u[0])), vus = new Map();
  for (const u of UNITES.filter((x) => ids.has(x.id))) for (let niveau = 0; niveau < 4; niveau++) for (let k = 1; k <= 60; k++) {
    const l = u.exercices(niveau, hasard(k * 7919 + niveau));
    assert.equal(l.length, 10, `${u.id} ${niveau}`);
    for (const x of l) {
      const texte = `${u.id} ${niveau} ${JSON.stringify(x)}`, cle = x.question?.cle ?? x.consigne.cle, valeurs = x.question?.valeurs ?? {};
      vus.set(u.id, (vus.get(u.id) ?? 0) + 1);
      if (x.genre === "point") {
        assert.deepEqual([x.x, x.y].map((n) => n + 0), placer(x).map((n) => n + 0), texte);
        assert.ok([x.x, x.y].every((n) => Number.isInteger(n) && n >= x.min && n <= x.max), texte);
        continue;
      }
      const juge = !x.question?.cle && JUGES.find(([m]) => m.test(cle));
      if (juge) { assert.deepEqual(x.options.map((o) => juge[1](o, x)), x.options.map((_, i) => i === x.bonne), texte); continue; }
      const f = x.genre === "qcm" && x.options[x.bonne].f, rep = x.genre === "nombre" ? x.reponse : f ? f[0] / f[1] : x.options[x.bonne];
      if (x.genre === "qcm") assert.equal(x.options.filter((o) => proche(o.f ? o.f[0] / o.f[1] : o, rep)).length, 1, texte);
      if (cle === "Calcule") assert.ok(proche(x.question[0].p[0] ** 2 + x.question[2].p[0] ** 2, rep), texte);
      else if (cle === "Trouve la valeur de x") {
        const [a, b] = x.question[0].split(" = ");
        for (let n = -40; n <= 40; n++) assert.equal(proche(valeur(a, { x: n }), valeur(b, { x: n })), n === rep, texte);
      } else if (/^Ces deux égalités/.test(cle)) {
        const bons = [];
        for (let a = -30; a <= 30; a++) for (let b = -30; b <= 30; b++) if (x.visuel.lignes.every((e) => { const [g, d] = e.split(" = "); return valeur(g, { x: a, y: b }) === valeur(d); })) bons.push(/vaut x/.test(cle) ? a : b);
        assert.deepEqual(bons, [rep], texte);
      } else {
        const regle = REGLES.find(([m]) => m.test(cle));
        assert.ok(regle, `sans vérification : ${texte}`);
        assert.ok(Math.abs(regle[1](x, valeurs, x.consigne.valeurs) - rep) < 5e-4, texte);
      }
      if (rep < 0) assert.ok(x.negatif || x.genre === "qcm" || x.reponse < 0, texte);
    }
  }
  assert.equal(vus.size, unites.length);
});
