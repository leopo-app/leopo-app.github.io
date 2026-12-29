// Nombres et proportions : chaque réponse est recalculée par un autre chemin, souvent en essayant tous les nombres.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_NOMBRES } from "../src/maths-nombres.js";
import { hasardDe } from "../src/outils.js";

const divise = (d, n) => Number.isInteger(n / d), compte = (n, f) => { let t = 0; for (let k = 1; k <= n; k++) if (f(k)) t++; return t; };
const premier = (n) => compte(n, (d) => divise(d, n)) === 2;
const plusGrand = (a, b) => { for (let d = Math.min(a, b); ; d--) if (divise(d, a) && divise(d, b)) return d; };
const plusPetit = (a, b) => { for (let k = 1; ; k++) if (divise(a, k) && divise(b, k)) return k; };
const premierEssai = (f, max = 5000) => { for (let n = 0; n <= max; n++) if (f(n)) return n; };
const proche = (a, b) => Math.abs(a - b) < 1e-6;
/** « 3.2 × 10⁴ » → 32000. */
const dix = (s) => { const [, a = 1, moins, e] = s.match(/^(?:([\d.]+) × )?10(⁻)?(.)$/); return a * 10 ** ((moins ? -1 : 1) * "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(e)); };
const VALEURS = [
  [/^Quel est le reste/, (x) => { let n = x.question[0]; while (n >= x.question[2]) n -= x.question[2]; return n; }],
  [/^Combien de diviseurs/, (x, v) => compte(v.n, (d) => divise(d, v.n))],
  [/^Quel est le plus grand diviseur/, (x) => plusGrand(x.question[0], x.question[2])], [/^Tu as .* pommes/, (x, v) => plusGrand(v.a, v.b)],
  [/^Quel est le plus petit multiple/, (x) => plusPetit(x.question[0], x.question[2])], [/^Un autobus/, (x, v) => plusPetit(v.a, v.b)],
  [/^Combien vaut cette fraction du nombre/, ({ question: [a, , n] }) => (a.f[0] / a.f[1]) * n],
  [/^Trouve le nombre positif/, (x) => { const [g, d] = x.question[0].split(" = "); return premierEssai((n) => n * n - Number(g.split(" − ")[1] ?? 0) === Number(d)); }],
  [/^Combien vaut ce produit/, (x) => { const [a, b] = x.question[0].match(/\d+/g); return premierEssai((n) => n * n === a * b); }],
  [/^Écris ce nombre/, (x) => dix(x.question[0])],
  [/^\{a\} cahiers|^Une recette/, (x, v) => premierEssai((n) => n * v.a === v.p * v.b)],
  [/^Quel nombre remplace/, ({ question: [a, , b] }) => premierEssai((n) => a.f[0] * n === a.f[1] * b.f[0])],
  [/^Une boisson/, (x, v) => premierEssai((n) => n * v.a === v.b * v.c)],
  [/a Tom à la fin/, (x, v) => premierEssai((n) => (v.n - n) * v.b === n * v.a)], [/a Léa à la fin/, (x, v) => premierEssai((n) => (v.n - n) * v.a === n * v.b)],
  [/^Une voiture/, (x, v) => Array(v.t).fill(v.v).reduce((a, b) => a + b)], [/^Un train/, (x, v) => premierEssai((n) => n * v.t === v.d)], [/^Un camion/, (x, v) => premierEssai((n) => n * v.v === v.d)],
  [/^À \{v\} km/, (x, v) => (v.v * v.m) / 60],
  [/sont à \{a\} cm/, (x, v) => Array(v.a).fill(v.k).reduce((a, b) => a + b)], [/sont séparées/, (x, v) => premierEssai((n) => n * v.k === v.d)], [/^Un plan/, (x, v) => premierEssai((n) => n === v.e * v.a) / 100],
  [/baisse de \{p\} %. Quel est/, (x, v) => v.n * (1 - v.p / 100)], [/augmente de/, (x, v) => v.n * (1 + v.p / 100)],
  [/a-t-il augmenté/, (x, v) => premierEssai((p) => proche(v.a * (1 + p / 100), v.b))], [/a-t-il baissé/, (x, v) => premierEssai((p) => proche(v.a * (1 - p / 100), v.b))],
  [/^Après une baisse/, (x, v) => premierEssai((n) => proche(n - (n * v.p) / 100, v.b))],
];
const q = (x) => x.f[0] / x.f[1];
/** Les questions à choix : chaque réponse est jugée seule. */
const JUGES = [
  [/est un multiple de/, (o, x, v) => divise(v.n, o)], [/est un diviseur de/, (o, x, v) => divise(o, v.n)], [/^Lequel est un nombre premier/, premier],
  [/^Quelle est la décomposition/, (o, x, v) => { const l = o.split(" × ").map(Number); return l.every(premier) && l.reduce((a, b) => a * b) === v.n; }],
  [/^Quelle est la forme la plus simple/, (o, x) => proche(q(o), q(x.question[0])) && plusGrand(...o.f) === 1],
  [/^Quel est le produit de/, (o, { question: [a, , b] }) => proche(q(o), q(a) * q(b))], [/^Quel est le quotient/, (o, { question: [a, , b] }) => proche(q(o) * q(b), q(a))],
  [/^Où se trouve/, (o, x, v) => o.valeurs.a ** 2 < v.n && v.n < o.valeurs.b ** 2],
  [/^Quelle est l'écriture scientifique/, (o, x) => { const a = Number(o.split(" × ")[0]); return a >= 1 && a < 10 && proche(dix(o), x.question[0]); }],
];

for (const [section, unites] of SECTIONS_NOMBRES) test(`${section} : chaque réponse est juste, et la seule`, () => {
  let n = 0;
  for (const [id] of unites) for (let niveau = 0; niveau < 4; niveau++) for (let g = 0; g < 60; g++) for (const x of UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 131 + niveau))) {
    const cle = x.question?.cle ?? x.consigne.cle, v = x.question?.valeurs ?? x.consigne.valeurs, texte = `${id} ${niveau} ${JSON.stringify(x)}`, juge = JUGES.find(([m]) => m.test(cle));
    if (juge) { assert.equal(x.options.length, 4, texte); assert.deepEqual(x.options.map((o) => juge[1](o, x, v)), x.options.map((_, i) => i === x.bonne), texte); }
    else {
      const attendu = VALEURS.find(([m]) => m.test(cle))?.[1](x, v);
      assert.ok(attendu !== undefined && proche(attendu, x.genre === "nombre" ? x.reponse : x.options[x.bonne]), `${attendu} ${texte}`);
      if (x.genre === "nombre") assert.match(String(x.reponse), /^\d+(\.\d{1,2})?$/, texte);
    }
    n++;
  }
  assert.ok(n > 10000, String(n));
});
