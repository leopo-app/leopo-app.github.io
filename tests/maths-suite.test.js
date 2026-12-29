// Écrire les nombres, vie courante et fonctions : chaque réponse est refaite par un autre chemin, souvent en essayant tous les nombres.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_SUITE, romain } from "../src/maths-suite.js";
import { hasardDe } from "../src/outils.js";

const proche = (a, b) => Math.abs(a - b) < 1e-6;
const essai = (f, max = 5000, pas = 1) => { for (let k = 0; k <= max; k++) if (f(k * pas)) return k * pas; };
/** Lire un nombre romain, signe par signe, de droite à gauche. */
const lire = (s) => { let t = 0, max = 0; for (const c of [...s].reverse()) { const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }[c]; if (v < max) t -= v; else { t += v; max = v; } } return t; };
const binaire = (s) => [...s].reduce((t, c) => t * 2 + Number(c), 0);
const f = (s, x) => { const [, d] = s.split(" = "); return Function("x", `return ${d.replace("x²", "x*x").replace(/(\d)x/, "$1*x").replace("−", "-")}`)(x); };
/** L'équation est-elle vraie pour x ? */
const vraie = (eq, x) => { const l = eq.match(/\d+/g).map(Number); return eq[0] === "(" ? (x - l[0]) * (x - l[1]) === 0 : x * x - l[0] * x + l[1] === 0; };
/** Une classe, élève par élève : combien font du foot, du tennis, les deux, aucun. */
const classe = (a, b, deux, aucun) => { const l = []; for (let k = 0; k < a - deux; k++) l.push("f"); for (let k = 0; k < b - deux; k++) l.push("t"); for (let k = 0; k < deux; k++) l.push("ft"); for (let k = 0; k < aucun; k++) l.push(""); return l; };
const PAS = { dizaine: 10, centaine: 100, millier: 1000, "l'unité": 1, dixième: 0.1 };

const VALEURS = [
  [/^Arrondis/, (x, v, cle) => { const pas = PAS[Object.keys(PAS).find((k) => cle.includes(k))]; let best = 0; for (let k = 0; k * pas <= v.n + pas; k++) if (Math.abs(k * pas - v.n) < Math.abs(best - v.n)) best = k * pas; return best; }],
  [/^Quel est ce nombre, écrit/, (x) => lire(x.question[0])], [/^Quel est le total/, (x) => lire(x.question[0]) + lire(x.question[2])],
  [/^Combien vaut ce nombre écrit en binaire/, (x) => binaire(x.question[0])],
  [/^Un article/, (x, v) => essai((r) => proche(Number(v.a) + r, v.b), 500, 0.25)], [/stylos identiques/, (x, v) => essai((u) => proche(u * v.n, Number(v.p)), 500, 0.25)],
  [/^Tu achètes/, (x, v) => Array(v.n).fill(Number(v.a)).reduce((a, b) => a + b, Number(v.b))],
  [/au bout d'un an/, (x, v) => (v.n / 100) * v.p], [/tu retires les intérêts/, (x, v) => { let t = 0; for (let k = 0; k < v.t; k++) t += (v.n / 100) * v.p; return t; }],
  [/^Tu places .* s'ajoutent/, (x, v) => { let s = v.n; for (let k = 0; k < 2; k++) s *= 1 + v.p / 100; return s; }],
  [/au moins un de ces sports/, (x, v) => classe(v.a, v.b, v.c, 0).length], [/ne font aucun de ces/, (x, v) => essai((d) => classe(v.a, v.b, v.c, d).length === v.n)],
  [/ne font aucun des deux/, (x, v) => essai((c) => c <= Math.min(v.a, v.b) && classe(v.a, v.b, c, v.d).length === v.n, 200)],
  [/combien vaut f\(/, (x, v) => f(v.f, v.x)], [/pour quel nombre x/, (x, v) => essai((n) => f(v.f, n) === v.y)],
  [/^Quelle est la plus grande solution/, (x) => { for (let n = 99; n >= 0; n--) if (vraie(x.question[0], n)) return n; }],
  [/^Combien font tous les nombres/, (x, v) => { let t = 0; for (let k = 1; k <= v.n; k++) t += k; return t; }],
  [/nombres impairs/, (x, v) => { let t = 0; for (let k = 1, n = 0; n < v.n; k += 2, n++) t += k; const l = x.question.filter((y) => typeof y === "number"); assert.equal(l.at(-1), 2 * v.n - 1); return t; }],
  [/^Tu plies/, (x, v) => { let c = 1; for (let k = 0; k < v.n; k++) c += c; return c; }], [/^À l'étape 1/, (x, v) => { let c = 1; for (let k = 0; k < v.n; k++) c = c + c + c; return c; }],
  [/^Un poteau/, (x, v) => essai((n) => n * v.b === v.a * v.c)], [/^Deux triangles/, (x, v) => { assert.ok(v.a < v.b && v.b < v.c && v.a + v.b > v.c); return essai((n) => n * v.a === v.c * v.d); }],
  [/^Une photo/, (x, v) => essai((n) => n * v.a === v.b * v.c)], [/^On multiplie par/, (x, v) => (7 * v.k) ** 2 / 49],
];
const grandeur = (n) => Number(n.toPrecision(1));
/** Les questions à choix : chaque réponse est jugée seule. */
const JUGES = [
  [/ordre de grandeur/, (o, { question: [a, , b] }) => o === grandeur(a) * grandeur(b) && Math.abs(o - a * b) / (a * b) < 0.2],
  [/en chiffres romains \?$/, (o, x, v) => lire(o) === v.n, /^Comment/], [/^Comment s'écrit \{n\} en binaire/, (o, x, v) => binaire(o) === v.n], [/juste après/, (o, x) => binaire(o) === binaire(x.question[0]) + 1],
  [/^Quel paquet/, (o, x) => x.options.every((y) => y === o || o.valeurs.p / o.valeurs.n < y.valeurs.p / y.valeurs.n)],
  [/^Quelle fonction/, (o, x, v) => f(o, v.a) === v.b && f(o, v.c) === v.d],
  [/^Quelles sont les deux solutions/, (o, x) => o.valeurs.a !== o.valeurs.b && vraie(x.question[0], o.valeurs.a) && vraie(x.question[0], o.valeurs.b)],
];

for (const [section, unites] of SECTIONS_SUITE) test(`${section} : chaque réponse est juste, et la seule`, () => {
  let n = 0;
  for (const [id] of unites) for (let niveau = 0; niveau < 4; niveau++) for (let g = 0; g < 60; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 149 + niveau));
    assert.equal(l.length, 10, `${id} ${niveau} ${g}`);
    for (const x of l) {
      const cle = x.question?.cle ?? x.consigne.cle, v = x.question?.valeurs ?? x.consigne.valeurs, texte = `${id} ${niveau} ${JSON.stringify(x)}`, juge = JUGES.find(([m, , aussi]) => m.test(cle) && (!aussi || aussi.test(cle)));
      if (juge) { assert.ok(x.options.length >= 3, texte); assert.deepEqual(x.options.map((o) => juge[1](o, x, v)), x.options.map((_, i) => i === x.bonne), texte); }
      else {
        const attendu = VALEURS.find(([m]) => m.test(cle))?.[1](x, v, cle);
        assert.ok(attendu !== undefined && proche(attendu, x.genre === "nombre" ? x.reponse : x.options[x.bonne]), `${attendu} ${texte}`);
        if (x.genre === "nombre") assert.match(String(x.reponse), /^\d+(\.\d{1,2})?$/, texte);
      }
      n++;
    }
  }
  assert.ok(n > 5000, String(n));
});

test("les nombres romains : chaque nombre de 1 à 3000 s'écrit et se relit, sans signe répété quatre fois", () => {
  for (let n = 1; n <= 3000; n++) { assert.equal(lire(romain(n)), n); assert.doesNotMatch(romain(n), /(.)\1{3}|VV|LL|DD/); }
  assert.deepEqual([4, 9, 14, 40, 90, 400, 1999, 2026].map(romain), ["IV", "IX", "XIV", "XL", "XC", "CD", "MCMXCIX", "MMXXVI"]);
});
